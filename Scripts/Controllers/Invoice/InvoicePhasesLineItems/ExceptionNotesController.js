lssMvcApp.controllerProvider.register("ExceptionNotesCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Exception Notes");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmExceptionNotes) != 'undefined')
        confirmLeavePage(event, $scope.frmExceptionNotes.$dirty, commonLssService.getTarget())
    });

    var profileData = localStorageService.get("userProfileData");
    var _envId = profileData.EnvId;
    var _employeeId = profileData.EmployeeId;
    var _matterId = localStorageService.get("matterResult");
    var _invoiceId = localStorageService.get("ExceptionInvoiceId");
    $scope.SelSearchTabValue = 'Firm';
    var _searchCriteria = { "Select1": new String(""), "Select2": new String(""), "SearchText": new String(""), "CurrentTab": new String($scope.SelSearchTabValue), "ShowInactiveNotes": new String("N") };
    var checkedNoteIds = {
    };
    var selNotesToInactivate = [];
    $scope.ShowLFCheckBox = true;
    $scope.InactiveNotesCountNew = 0;
    $scope.isNotesSelected = false;
    $scope.blnShowInactiveNotes = false;
    $scope.doNotShowToLF = true;
    $scope.EditNoteText = "";
    $scope.SearchTabValues = $scope.Labels.cmbSearchTabText.split(',');
    $scope.SearchCriteriaValues = $scope.Labels.cmbSearchCriteriaText.split(',');
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    if (systemParentCoOptions[0].ShowMatterorExceptionnotestoLawFirm == "N") {
        $("#cbDoNotShowToLF").prop("checked", true);
    }
    else {
        $("#cbDoNotShowToLF").prop("checked", false);
    }
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.ShowBudgetStaffNotes = systemParentCoOptions[0].DisplayBudgetStaffingNotesonLineItems == "Y";
    var addUpdateExceptionNotesData = {
        LineItemExceptionNotesVM: []
    };

    $scope.exceptionNotesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Exception Grid Export', 'exceptionNotesGrid'));


    // LSS-6863 - Get Parent Company Name and disable checkbox if it is GAIC
    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        success: function (result) {
            if (result[0].PARENT_COMPANY_NAME.trim().toUpperCase() === "GAIC") {
                $scope.DisableDontShowLF = true;
            }
        },
        error: function (result) {
            $scope.DisableDontShowLF = false;
        }
    });

    $scope.loadExceptionNotesData = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getExceptionNotesAPI,
                    dataType: "json",
                    data: {
                        envId: _envId,
                        matterId: _matterId,
                        searchCriteria: JSON.stringify(_searchCriteria),
                        InvoiceId: _invoiceId,
                    },
                    async: true,
                    cache: false,
                    success: function (data) {
                        if (data !== null) {
                            options.success(data);
                        }
                    },
                    error: function (data) {
                        showLssNotification('', $scope.Labels.MsgErrorRead, 'Error');
                    }
                });
            },
            update: function (options) {
                prepareExceptionNotesObject(options, "UPDATE");

                $.ajax({
                    url: updateExceptionNotesAPI,
                    dataType: "json",
                    data: {
                        envId: _envId,
                        empId: _employeeId,
                        lineItemExceptionNotes: JSON.stringify(addUpdateExceptionNotesData)
                    },
                    async: false,
                    cache: false,
                    success: function (data) {
                        localStorageService.add("cDirty", 'false');
                        options.success(data);
                        showLssNotification('', $scope.Labels.msgSaveConfirmation, 'success');
                        $scope.loadExceptionNotesData.read();
                    },
                    error: function (data) {
                        showLssNotification('', $scope.Labels.MsgErrorSave, 'Error');
                    }
                });
            },
            create: function (options) {
                if ((options.data["NotesSubject"] == null || options.data["NotesSubject"] == '') && (options.data["NoteText"] == null || options.data["NoteText"] == '')) {
                    showLssNotification('', $scope.Labels.MsgSubjectNote, 'success');
                    return;
                }
                prepareExceptionNotesObject(options, "CREATE");

                $.ajax({
                    url: updateExceptionNotesAPI,
                    dataType: "json",
                    data: {
                        envId: _envId,
                        empId: _employeeId,
                        lineItemExceptionNotes: JSON.stringify(addUpdateExceptionNotesData)
                    },
                    async: false,
                    cache: false,
                    success: function (data) {
                        localStorageService.add("cDirty", 'false');
                        options.success(data);
                        showLssNotification('', $scope.Labels.msgSaveConfirmation, 'success');
                        $scope.loadExceptionNotesData.read();
                    },
                    error: function (data) {
                        showLssNotification('', $scope.Labels.MsgErrorSave, 'Error');
                    }
                });
            }
        },
        //pageSize: $scope.exceptionNotesGridOptions.pageable.pageSize,
        pageSize: 10,
        schema: {
            model: {
                id: "NoteId",
                fields: {
                    MatterId: { editable: false, nullable: false },
                    //ExceptionNotesId: { editable: false, nullable: false },
                    NoteId: { editable: false, nullable: false },
                    NoteType: { editable: false, nullable: false },
                    NoteDate: { editable: false, type: "date", nullable: false },
                    Author: { editable: false, nullable: false },
                    AuthorId: { editable: false, nullable: false },
                    InactiveIndicator: { editable: false, nullable: false },
                    PrivilegeInd: { editable: true, nullable: true },
                    NotesSubject: {
                        editable: true, nullable: false,
                        validation: {
                            required: { message: $scope.Labels.MsgMandatorySubject },
                        }
                    },
                    NoteText: { editable: true, nullable: true }
                }
            }
        }
    });

    $scope.exceptionNotesGridOptions.dataSource = $scope.loadExceptionNotesData;
    $scope.exceptionNotesGridOptions.autoBind = true;
    $scope.exceptionNotesGridOptions.toolbar = [{
        name: "create", text: $scope.Labels.LblAddNote }];

        $scope.exceptionNotesGridOptions.columns = [
        {
            template: "<input type='checkbox' class='gridcheckbox' />", width:"30px"
        },
        {
            field: "NoteDate", title: $scope.Labels.GridColDate, format: "{0:MM/dd/yyyy}", width: "100px"
        },
        {
            field: "Author", title: $scope.Labels.GridColAuthor, width: "150px"
        },
        {
            field: "NotesSubject", title: $scope.Labels.GridColSubject, width: "150px"
        },
        {
            field: "NoteText", title: $scope.Labels.GridColText
        },
        {
            command: [{
                name: "edit", text: { edit: " ", cancel: " ", update: " " }
            }], title: "", width: "50px"
        }];

    $scope.exceptionNotesGridOptions.editable = {
        mode: "popup",
        template: $("#exceptionnotes_editor").html()
    };

    $scope.OnctrlKeyPress = function (e) {
        localStorageService.add("cDirty", 'true');
    }

    $scope.exceptionNotesGridOptions.edit = function (e) {
        if (systemParentCoOptions[0].ShowMatterorExceptionnotestoLawFirm == "N") {
        if (e.model.PrivilegeInd == 'N') {
            $("#cbDoNotShowToLF").prop("checked", false);
        }
        else
                $("#cbDoNotShowToLF").prop("checked", true);
        }
        else
            $("#cbDoNotShowToLF").prop("checked", false);
        e.container.parent().find('.k-window-title').text(e.model.isNew() ? $scope.Labels.Addlbl : $scope.Labels.Editlbl);
       
        $(".k-grid-cancel").unbind('click');
        $(".k-grid-cancel").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-grid-cancel").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        });
        SetFocus('txtNotesSubject', 1000, 1);
    };

    function selectRow() {
        $scope.isNotesSelected = false;
        $("#btnInactivateNote").css("opacity", "0.5");
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        var checked = this.checked;
        var row = $(this).closest("tr");
        var grid = $("#exceptionNotesGrid").data("kendoGrid");
        var dataItem = grid.dataItem(row);

        checkedNoteIds[dataItem.NoteId]= checked;
        if (checked) {
            //-select the row
            row.addClass("k-state-selected");
        } else {
            //-remove selection
            row.removeClass("k-state-selected");
        }
        //enable Inactivate Note button if any of the note is selected.
                for (var noteId in checkedNoteIds) {
            if (checkedNoteIds[noteId]) {
                $scope.isNotesSelected = true;
                $("#btnInactivateNote").css("opacity", "1");
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
                }
    }

    $scope.exceptionNotesGridOptions.dataBound = function (e) {
        $scope.isNotesSelected = false;
        $("#btnInactivateNote").css("opacity", "0.5");
        commonLssService.CheckGrid('LSS Exception Notes Grid Export', 'exceptionNotesGrid');
        var dsData = this.dataSource.data();

        if (this.dataSource.total() == 0) {  //Show a message if no exception notes available.
            var colCount = this.columns.length;
            this.tbody.append('<tr class="kendo-data-row"><td colspan="' + colCount + '" class="no-data" style="text-align: center">' + $scope.Labels.NoExceptionNotesMsg + '</td></tr>');
        }

        if (dsData !== null && dsData.length > 0) {
            this.table.on("click", ".gridcheckbox", selectRow);
            for (var i = 0; i < dsData.length; i++) {
                if (dsData[i].InactiveIndicator === 'Y') {
                    var row = this.tbody.find("tr[data-uid='" + dsData[i].uid + "']")
                    // Show / Hide Inactive Notes
                if (!$scope.blnShowInactiveNotes) {
                    row.hide();     //TODO: shall remove the inactive rows from datasource / grid if any issues.
                }
                else {  //change the style of inactive note rows.
                    this.tbody.find("tr[data-uid='" + dsData[i].uid + "'] input.gridcheckbox").remove();
                    this.tbody.find("tr[data-uid='" + dsData[i].uid + "'] td:first").text('INA');
                    this.tbody.find("tr[data-uid='" + dsData[i].uid + "'] a.k-grid-edit").remove();
                    row.addClass("InactiveExceptionNotes");
                }
                }
                //To retain the checked rows.
                    if (checkedNoteIds[dsData[i].NoteId]) {
                        $scope.isNotesSelected = true;
                        $("#btnInactivateNote").css("opacity", "1");
                        this.tbody.find("tr[data-uid='" + dsData[i].uid + "']")
                        .addClass("k-state-selected")
                        .find(".gridcheckbox")
                    .attr("checked", "checked");
                    }
            }
        }
    }

    function prepareExceptionNotesObject(options, opType) {
        if ($scope.TabValue == "") $scope.TabValue = "FEX";
                    var today = new Date();
                    var _noteUpdatedDate = (today.getMonth() + 1) + "/" + today.getDate() + "/" + today.getFullYear() + " " + today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
                    addUpdateExceptionNotesData = {
                        LineItemExceptionNotesVM: []
                    };
                var jsonData = { 
                    };
                    if(opType === "UPDATE") {
                        Object.keys(options.data).forEach(function(column) {
                            jsonData[column]= options.data[column]
                        });
                    jsonData["NoteDate"]= _noteUpdatedDate;
                    jsonData["ReferenceId"] = _matterId;
                    jsonData["InvoiceId"] = _invoiceId;
                    jsonData["PrivilegeInd"] = $('#cbDoNotShowToLF').is(':checked') ? "Y" : "N";
                    addUpdateExceptionNotesData.LineItemExceptionNotesVM.push(jsonData);
                    }
                    else if (opType === "CREATE") {
                        jsonData["NoteId"]= "0";
                        jsonData["MatterId"]= _matterId;
                        jsonData["NoteType"] = $scope.TabValue;
                        jsonData["AuthorId"]= _employeeId;
                        jsonData["NoteDate"]= _noteUpdatedDate;
                        jsonData["NotesSubject"]= options.data["NotesSubject"];
                        jsonData["InactiveIndicator"]= "N";
                        jsonData["NoteText"]= options.data["NoteText"];
                        jsonData["PrivilegeInd"] = $('#cbDoNotShowToLF').is(':checked') ? "Y" : "N";
                        jsonData["ReferenceId"] = _matterId;
                        jsonData["InvoiceId"] = _invoiceId;
                        addUpdateExceptionNotesData.LineItemExceptionNotesVM.push(jsonData);
                    }
                    else if (opType === "INACTIVATE") {
                        var grdData = $("#exceptionNotesGrid").data("kendoGrid").dataSource.data();
                        for (var i = 0; i < selNotesToInactivate.length; i++) {
                            var res = $.grep(grdData, function (row) {
                                return row.NoteId == selNotesToInactivate[i];
                            });
                            jsonData = {
                    };
                            jsonData["NoteId"]= res[0]["NoteId"];
                            jsonData["MatterId"]= res[0]["MatterId"];
                            jsonData["NoteType"]= res[0]["NoteType"];
                            jsonData["AuthorId"]= res[0]["AuthorId"];
                            jsonData["NotesSubject"]= res[0]["NotesSubject"];
                            jsonData["NoteText"]= res[0]["NoteText"];
                            jsonData["PrivilegeInd"]= res[0]["PrivilegeInd"];
                            jsonData["InactiveIndicator"]= "Y";
                            jsonData["NoteDate"]= _noteUpdatedDate;
                            jsonData["ReferenceId"] = _matterId;
                            jsonData["InvoiceId"] = _invoiceId;
                            addUpdateExceptionNotesData.LineItemExceptionNotesVM.push(jsonData);
                        }
                    }
                }

    $scope.GetExceptionNotesStatus = function () {
        $http({
            method: 'GET',
            cache: false,
            async: false,
            url: getExceptionNotesStatusAPI,
            dataType: "json",
            params: {
                envId: EnvId,
                matterId: MatterId
            }
        }).success(function(data) {
            options.success(data);
            $scope.loadExceptionNotesData.read();
        }).error(function(data) {
            options.error(data);
        });
    }

    $scope.ShowInactiveNotes = function () {
        $scope.blnShowInactiveNotes = this.checked;
        if ($scope.blnShowInactiveNotes === true)
            _searchCriteria.ShowInactiveNotes = "Y";
        else
            _searchCriteria.ShowInactiveNotes = "N";

        $scope.loadExceptionNotesData.read();
    }

    $scope.InactivateNote = function () {
        selNotesToInactivate = [];
        for (var noteId in checkedNoteIds) {
            if (checkedNoteIds[noteId]) {
                selNotesToInactivate.push(noteId);
            }
        }
        prepareExceptionNotesObject(null, "INACTIVATE");
        $http({
            method: 'GET',
            cache: false,
            async: false,
            url: updateExceptionNotesAPI,
            dataType: "json",
            params: {
                envId: _envId,
                empId: _employeeId,
                lineItemExceptionNotes: JSON.stringify(addUpdateExceptionNotesData)
            }
        }).success(function (data) {
            localStorageService.add("cDirty", 'false');
            showLssMessage($scope.Labels.msgTitle, $scope.Labels.msgInactivateConfirmation);
            $scope.loadExceptionNotesData.read();
            checkedNoteIds = {
            };    //reset the checked list.
            $scope.inActiveCount();
        }).error(function(data) {
            showLssMessage($scope.Labels.msgTitle, $scope.Labels.MsgNotesError);
        });
    }
    $scope.lblRequiredMsg = '';
    $scope.TabValue = '';
    $scope.GetDataItem = function (e, SelectedItem) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            e.preventDefault();
            e.stopPropagation();
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $scope.GetDataItem(e,SelectedItem);
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
        else {
            $scope.GetTabbedDataItem(SelectedItem);
        }
    }

    $scope.GetTabbedDataItem = function (SelectedItem) {
        $scope.ShowLFCheckBox = true;
        $scope.checked = false;
        
        if (SelectedItem == 'Matter') {
            $scope.SelSearchTabValue = SelectedItem;
            $scope.TabValue = 'MAT';
            $scope.doNotShowToLF = true;
        }
        else if (SelectedItem == 'Case') {
            $scope.SelSearchTabValue = SelectedItem;
            $scope.TabValue = 'CAS';
            $scope.ShowLFCheckBox = false;
            $scope.doNotShowToLF = false;
        }
        else if (SelectedItem == 'Firm') {
            $scope.SelSearchTabValue = SelectedItem;
            $scope.TabValue = 'FEX';
            $scope.doNotShowToLF = true;
            $scope.lblRequiredMsg = '';
            $('#lblRequiredMsg').hide();
             } else if (SelectedItem == 'Budget') {
            $scope.SelSearchTabValue = SelectedItem;
            $scope.TabValue = 'BUD';
            $scope.doNotShowToLF = true;
        } else if (SelectedItem == 'Staffing') {
            $scope.SelSearchTabValue = SelectedItem;
            $scope.TabValue = 'STF';
            $scope.doNotShowToLF = true;
        }
        var cbxSearchTab = $("#cmbSearchTab").data("kendoComboBox");
        cbxSearchTab.value($scope.SelSearchTabValue);
        $scope.SearchExceptionNotes();
        $scope.inActiveCount();
    }

    $scope.loadGrid = function () {
        var panelbar = $("#searchCriteriaPanelBar").data("kendoPanelBar");
        panelbar.collapse($("li", panelbar.element));

        $scope.exceptionNotesGridOptions.autoBind = true;
        $scope.exceptionNotesGridOptions.dataSource.read();
    }

    $scope.SearchExceptionNotes = function () {
        //TODO: Set search criteria value and call load grid.
        switch ($scope.SelSearchCriteriaValue) {
            case '1':
                _searchCriteria.Select2 = 'allwords';
                break;
            case '2':
                _searchCriteria.Select2 = 'oneword';
                break;
            case '3':
                _searchCriteria.Select2 = 'exactword';
                break;
            case '4':
                _searchCriteria.Select2 = 'nowords';
                break;
            default:
                _searchCriteria.Select2 = 'allwords';
                break;
        }
        switch ($scope.SelSearchTabValue) {
            case '1':
            case '2':
                _searchCriteria.Select1 = "";
                _searchCriteria.CurrentTab = $('#Tabs li.k-state-active')[0].innerText;
                break;
            default:
                _searchCriteria.Select1 = "";
                _searchCriteria.CurrentTab = $scope.SelSearchTabValue;
                break;
        }
        _searchCriteria.SearchText = $scope.SearchText;
        //_searchCriteria.CurrentTab = $scope.SelSearchTabValue;
        _searchCriteria.ShowInactiveNotes = "N";
        $scope.loadGrid();
    }

                $scope.resetSearch = function () {
        $scope.SelSearchCriteriaValue = '';
        $scope.SearchText = '';
                }



    var dataVals = [];
    $.each($scope.SearchTabValues, function (i, p) {
        dataVals.push({ text: p, value: ++i });
    });
    $scope.searchTabValuesDS = dataVals;

    $("#cmbSearchTab").kendoComboBox({ dataSource: $scope.searchTabValuesDS, dataTextField: "text", dataValueField: "value" });

    var cbxSearchTab = $("#cmbSearchTab").data("kendoComboBox");
    cbxSearchTab.value($scope.SelSearchTabValue);

    var dataSearchVals = [];
    $.each($scope.SearchCriteriaValues, function (i, p) {
        dataSearchVals.push({ text: p, value: ++i });
    });
    $scope.searchCriteriaValuesDS = dataSearchVals;

    $("#cmbSearchCriteria").kendoComboBox({ dataSource: $scope.searchCriteriaValuesDS, dataTextField: "text", dataValueField: "value" });

    
    $scope.resetSearch();

    $scope.inActiveCount = function () {
        var _searchCriteriaNew = { "Select1": new String(""), "Select2": new String(""), "SearchText": new String(""), "CurrentTab": new String($scope.SelSearchTabValue), "ShowInactiveNotes": new String("Y") };

        $.ajax({
            url: getExceptionNotesAPI,
            dataType: "json",
            data: {
                envId: _envId,
                matterId: _matterId,
                searchCriteria: JSON.stringify(_searchCriteriaNew),
                InvoiceId: _invoiceId,
            },
            async: false,
            cache: false,
            success: function (data) {
                if (data !== null) {
                    $scope.InactiveNotesCountNew = 0;
                    // Get the Inactive Notes count
                    for (var i = 0; i < data.length; i++) {
                        if (data[i].InactiveIndicator === 'Y') {
                            $scope.InactiveNotesCountNew = $scope.InactiveNotesCountNew + 1;  // Count the Inactive Notes to display.
                        }
                    }

                }
            },
            error: function (data) {
                showLssNotification('', 'Error occurred while getting the data.', 'Error');
            }
        });
    }

    $scope.inActiveCount();

    $scope.CloseExcepNotesWindow = function () {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            event.preventDefault();
            event.stopPropagation();
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
        else {
            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        }
    }
}]);