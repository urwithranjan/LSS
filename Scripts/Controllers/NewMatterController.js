lssMvcApp.controllerProvider.register("NewMatterCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();

    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("New Matter");
        $scope.$on("$locationChangeStart", function (event) {
            if (typeof ($scope.frmNewMatter) != 'undefined')
                confirmLeavePage(event, $scope.frmNewMatter.$dirty, commonLssService.getTarget())
        });
        $scope.ssoClaimNo = localStorageService.get("ssoClaimNo");
        if ($scope.ssoClaimNo !== null && $scope.ssoClaimNo !== "") {
            localStorageService.remove("ssoClaimNo");
            setTimeout(function () {
                $scope.ShowSearchPanel();
                $("#searchvalue").val($scope.ssoClaimNo);
                $scope.rdoCLMCLMNT = "CLM";
                $scope.SearchClaimants();
            });
        }
        commonLssService.updateFieldSettingsWithMatterInfo("", "");

        var _envid = localStorageService.get("userProfileData").EnvId;
        var _empid = localStorageService.get("userProfileData").EmployeeId;
        var Claimnumber;
        var Claimantname;
        var DateOfLossFilter;
        var PolicyHolderFilter;
        var ClaimRep;
        var sClaimantIds = "";
        var sOccurrenceId = "0";
        var ClaimantIds = [];
        var OccurrenceIds = [];
        var checkedIds = {};
        var sInsuredName = "";
        var DivAndOffValue = "";
        var DivOffDefaultValue;
        var DivOffIndex = 0;
        $scope.ClaimantId = 0;
        $scope.DupMatterReturnMessage = '';
        $scope.AddPanelDirty = false;
        $scope.isClientPMAIC = false;
        var OccurrenceColumn = 2;
        var PolicyHolderColumn = 3;
        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        if (Ids.split(",")[0] === "TODO")
            $scope.ClaimantId = Ids.split(",")[1];

        //$scope.Labels = GetScreenLocalizationLabels("NewMatter");
        $scope.Labels = commonLssService.getCurrentLabels();

        $scope.bShowSearchPanel = true;

        LoadNewMatterScreen();

        function LoadNewMatterScreen() {
            $.ajax({
                url: getCreateMatterScreenDetailsAPI,
                data: {
                    iEnvId: _envid,
                    iEmpId: _empid,
                    sClaimantId: $scope.ClaimantId
                },
                async: false,
                cache: false,
                dataType: "json",
                success: function (result) {
                    $scope.sourceDivisionAndOffice = result.lstDivionAndOffice;
                    DivOffDefaultValue = $.grep($scope.sourceDivisionAndOffice, function (item, index) {
                        if (item.DivAndOfficeId.trim().match(result.DivOffKey))
                            DivOffIndex = index
                    });
                }
            });
        }
        $(".clearable").each(function () {

            var $inp = $(this).find("input:text"),
                $cle = $(this).find(".clearable__clear");

            $inp.on("input", function () {
                $cle.toggle(!!this.value);
            });

            $cle.on("click", function (e) {
                e.preventDefault();
                $inp.val("").trigger("input");
            });

        });
        $scope.$on("kendoRendered", function (e) {
            $('#DivisionAndOffice').data("kendoComboBox").list.width("auto");
            var CLMCOBCtrl = $('#DivisionAndOffice').data("kendoComboBox");
            if ((CLMCOBCtrl !== undefined) && (CLMCOBCtrl !== null)) {
                CLMCOBCtrl.select(DivOffIndex);
                $scope.divisionChange();
            }
        });

        $scope.divisionChange = function (e) {
            if ($('#DivLineOfBusiness').data('kendoComboBox') !== undefined) {
                $('#DivLineOfBusiness').data('kendoComboBox').text("");
            }
            var DivisionAndofficedropdown = $('#DivisionAndOffice').data("kendoComboBox").value();
            var divisionid = DivisionAndofficedropdown.split('/')[0];
            if (divisionid === "") {
                divisionid = 0;
            }



            $("#DivLineOfBusiness").kendoComboBox({
                dataTextField: "Description",
                dataValueField: "Code",
                autoBind: true,
                serverFiltering: true,
                placeholder: "Line Of Business",
                dataSource: {
                    transport: {
                        read: {
                            url: getLOBDivisionAPI,
                            data: {
                                iEnvid: _envid,
                                iMatterId: -1,
                                iDivision: divisionid
                            }

                        }
                    },
                    requestEnd: function (e) {

                        if (e.response.filter(obj => obj.Code == '').length == 0) {
                            e.response.unshift({
                                Description: "  ", Code: ""
                            });
                        }

                    }
                },

                dataBound: function (e) {
                    setTimeout(function () {
                        //$('#DivLineOfBusiness').data('kendoComboBox').select(function (dataItem) {
                        //    return dataItem.Code === divisionLineBusinesscd;
                        //});

                        if ($('#DivLineOfBusiness').data('kendoComboBox').select() === -1) { //check whether any item is selected
                            $('#DivLineOfBusiness').data('kendoComboBox').select(0);
                        }
                    });
                }
            })



        }

        $scope.GridSortData = [{
            key: "ClaimantID", Value: "a.claimant_id"
        }, {
            key: "ClaimantName", Value: "claimant_name"
        }, {
            key: "OccurrenceID", Value: "occurrence_id"
        }, {
            key: "OccurrenceDesc", Value: "occurrence_desc"
        }, {
            key: "CustReferenceNo", Value: "b.cust_reference_no"
        }, {
            key: "DateOfLoss", Value: "occurrence_dt"
        }, {
            key: "PolicyHolderName", Value: "b.policy_holder_name"
        }, {
            key: "ClaimHandler", Value: "(isnull(c.first_name,'')+' '+isnull(c.last_name,''))"
        }];
        $scope.sortOrderData = "";
        function sortColumn(sortData) {
            if (sortData.length != 0) {
                for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                    if ($scope.GridSortData[i].key == sortData[0].field) {
                        $scope.value = $scope.GridSortData[i].Value;
                        break;
                    }
                }
                $scope.sortOrderData = ' ' + $scope.value + " " + sortData[0].dir + '';
            }
        }
        function filterColumn(filterData) {
            $scope.Datafilter = "";
            var filterValue = "";
            var filterColumn = "";
            //todo: rajnarayananv
            if (filterData.length != 0) {
                for (var j = 0; j <= filterData.length - 1; j++) {
                    for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                        if ($scope.GridSortData[i].key == filterData[j].field) {

                            filterColumn = $scope.GridSortData[i].Value;

                            if ($scope.GridSortData[i].Value == 'occurrence_dt') {
                                //filterValue = filterData[j].value.getFullYear() + "/" + (filterData[j].value.getMonth() + 1) + "/" + filterData[j].value.getDate();
                                filterValue = ('0' + (filterData[j].value.getMonth() + 1)).slice(-2) + '/' + ('0' + filterData[j].value.getDate()).slice(-2) + '/' + filterData[j].value.getFullYear();
                            } else {                                
                                filterValue = filterData[j].value;
                            }

                            if (filterData[j].operator == "eq") {
                                $scope.Datafilter = filterColumn + ' = ' + "'" + filterValue + "'";
                                if (filterColumn == "claimant_name") Claimantname = filterValue;
                                if (filterColumn == "b.cust_reference_no") Claimnumber = filterValue;
                                if (filterColumn.includes("first_name")) ClaimRep = filterValue;
                                if (filterColumn == "occurrence_dt") DateOfLossFilter = filterValue;
                                if (filterColumn == "b.policy_holder_name") PolicyHolderFilter = filterValue;
                            }
                            else if (filterData[j].operator == "neq") {
                                $scope.Datafilter = filterColumn + ' <> ' + "'" + filterValue + "'";
                                if (filterColumn == "claimant_name") Claimantname = filterValue;
                                if (filterColumn == "b.cust_reference_no") Claimnumber = filterValue;
                                if (filterColumn.includes("first_name")) ClaimRep = filterValue;
                            }
                            else if (filterData[j].operator == "startswith") {
                                $scope.Datafilter = filterColumn + ' like ' + "'" + filterValue + "%'";
                                if (filterColumn == "claimant_name") Claimantname = filterValue + "%";
                                if (filterColumn == "b.cust_reference_no") Claimnumber = filterValue + "%";
                                if (filterColumn.includes("first_name")) ClaimRep = filterValue + "%";
                                if (filterColumn == "b.policy_holder_name") PolicyHolderFilter = filterValue + "%";
                            }
                            else if (filterData[j].operator == "endswith") {
                                $scope.Datafilter = filterColumn + ' like' + "'%" + filterValue + "'";
                                if (filterColumn == "claimant_name") Claimantname = "%" + filterValue;
                                if (filterColumn == "b.cust_reference_no") Claimnumber = "%" + filterValue;
                                if (filterColumn.includes("first_name")) ClaimRep = "%" + filterValue;
                                if (filterColumn == "b.policy_holder_name") PolicyHolderFilter = "%" + filterValue;
                            }
                            else if (filterData[j].operator == "contains") {
                                $scope.Datafilter = filterColumn + ' like' + "'%" + filterValue + "%'";
                                if (filterColumn == "claimant_name") Claimantname = "%" + filterValue + "%";
                                if (filterColumn == "b.cust_reference_no") Claimnumber = "%" + filterValue + "%";
                                if (filterColumn.includes("first_name")) ClaimRep = "%" + filterValue + "%";
                                if (filterColumn == "b.policy_holder_name") PolicyHolderFilter = "%" + filterValue + "%";
                            }
                            else if (filterData[j].operator == "doesnotcontain") {
                                $scope.Datafilter = filterColumn + ' not like' + "'%" + +filterValue + "%'";
                                if (filterColumn == "claimant_name") Claimantname = "%" + filterValue + "%";
                                if (filterColumn == "b.cust_reference_no") Claimnumber = "%" + filterValue + "%";
                                if (filterColumn.includes("first_name")) ClaimRep = "%" + filterValue + "%";
                                if (filterColumn == "b.policy_holder_name") PolicyHolderFilter = "%" + filterValue + "%";
                            }
                            else if (filterData[j].operator == "gte") {
                                $scope.Datafilter = filterColumn + ' >=' + "'" + filterValue + "'";
                            }
                            else if (filterData[j].operator == "gt") {                                
                                $scope.Datafilter = filterColumn + ' >' + "'" + filterValue + "'";
                            }
                            else if (filterData[j].operator == "lte") {
                                $scope.Datafilter = filterColumn + ' <=' + "'" + filterValue + "'";
                            }
                            else if (filterData[j].operator == "lt") {
                                $scope.Datafilter = filterColumn + ' <' + "'" + filterValue + "'";
                            }
                            break;
                        }
                    }
                    $scope.gridFilterData += $scope.Datafilter + " and ";
                }
            }
        }


        $scope.ShowSearchPanel = function () {
            if ($scope.bShowSearchPanel == false)
                $scope.bShowSearchPanel = true;
            else $scope.bShowSearchPanel = false;
        }

        $.ajax({
            url: getParentCompanyOptions,
            data: {
                envId: _envid,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
            },
            error: function (result) {
            }
        });

        if ($scope.ParentCompanyName.toUpperCase() === "PMAIC") {
            $scope.isClientPMAIC = true;
        }

        var ClaimantGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Claimant Grid Export', 'claimantGrid'));
        $scope.gridData =
               {
                   PageNumber: 1,
                   TotalRecordToFetch: ClaimantGridOptions.pageable.pageSize
               }        

        SetFocus('MatterName', 1000, 1);
        $scope.ClaimantDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    Claimantname = null
                    Claimnumber = "-1";
                    ClaimRep = null;
                    DateOfLossFilter = null;
                    PolicyHolderFilter = null;

                    $scope.gridData.PageNumber = options.data.page;
                    $scope.gridData.TotalRecordToFetch = parseInt(options.data.pageSize);
                    $scope.gridFilterData = "";

                    if (options.data.sort != undefined && options.data.sort.length != 0) {
                        sortColumn(options.data.sort);
                    }

                    if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                        filterColumn(options.data.filter.filters);
                    }
                    if (($("#searchvalue").val() !== null && $("#searchvalue").val() !== "" && $("#searchvalue").val() !== "undefined") || (options.data.filter != undefined || options.data.sort != undefined)) {
                       FillSearchCriteria();                        

                    $.ajax({
                        url: searchClaimantsAPI,
                        dataType: "json",
                        type: 'POST',
                        contentType: 'application/json; charset=utf-8',
                        data: JSON.stringify({
                            iEnvId: _envid,
                            ClLastName: Claimantname,
                            ClaimNumber: Claimnumber,
                            iEmpId: _empid,
                            ClaimRep: ClaimRep,
                            DateOfLoss: DateOfLossFilter,
                            PolicyHolderName: PolicyHolderFilter,
                            PageNumber: $scope.gridData.PageNumber,
                            TotalRecordToFetch: $scope.gridData.TotalRecordToFetch,
                            sortOrder: $scope.sortOrderData,
                            GridFilter: $scope.gridFilterData
                        }),
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            },
                            error: function (result) {
                            }
                        });
                    }
                    else {
                        $.ajax({
                            url: getAllClaimantsAPI,
                            dataType: "json",
                            data: {
                                iEnvId: _envid,
                                sClaimantId: $scope.ClaimantId,
                                iEmpId: _empid,
                                PageNumber: $scope.gridData.PageNumber,
                                TotalRecordToFetch: $scope.gridData.TotalRecordToFetch
                            },
                            async: true,
                            cache: false,
                            success: function (result) {
                                options.success(result);
                                if ($scope.ClaimantId != 0 && result.length != 0) {
                                    ClaimantIds.push(result[0].ClaimantID);
                                    OccurrenceIds.push(result[0].OccurrenceID)
                                    sInsuredName = result[0].PolicyHolderName;
                                }
                                else {
                                    $scope.ClaimantId = 0;
                                }
                                kendo.ui.progress($("#claimantGrid"), false);
                            },
                            error: function (result) {
                            }
                        });
                    }
                }
            },
            pageSize: ClaimantGridOptions.pageable.pageSize,
            serverPaging: true,
            //serverFiltering: true,
            serverSorting: true,
            schema: {
                model: {
                    id: "",
                    fields: {
                        ClaimantName: { editable: false, nullable: false },
                        OccurrenceDesc: { editable: false, nullable: true },
                        CustReferenceNo: { editable: false, nullable: true },
                        DateOfLoss: { editable: false, nullable: true, type: "date" },
                        ClaimHandler: { editable: false, nullable: true },
                        PolicyHolderName: { editable: false, nullable: true }
                    }
                },
                total: function (response) {
                    if (response.length == 0)
                        return 0;
                    else
                        return response[0].Totalcount;
                }
            }
        });

        $("#claimantGrid").kendoGrid({
            dataSource: $scope.ClaimantDataSource,
            sortable: ClaimantGridOptions.sortable,
            pageable: ClaimantGridOptions.pageable,
            dataBound: gridDataBound,
            resizable: ClaimantGridOptions.resizable,
            columnMenu: ClaimantGridOptions.columnMenu,
            selectable: ClaimantGridOptions.selectable,
            scrollable: ClaimantGridOptions.scrollable,
            groupable: {
                messages: {
                    empty: $scope.Labels.grpMsg
                }
            },
            reorderable: ClaimantGridOptions.reorderable,
            filterable: ClaimantGridOptions.filterable,
            columnMenuInit: ClaimantGridOptions.columnMenuInit,
            columns: [
                {
                    template: kendo.template($("#selecttemplate").html()), width: '30px', headerTemplate: '<i class="mdi mdicolor1 mdi-18px mdi-select"></i>'
                },
                { field: "ClaimantName", hidden: false, title: $scope.Labels.grdClaimant },
                { field: "OccurrenceDesc", hidden: $scope.isClientPMAIC, title: $scope.Labels.grdOccDesc, width: '500px' },
                { field: "PolicyHolderName", hidden: !$scope.isClientPMAIC, title: $scope.Labels.grdPolicyHolder, width: '500px' },
                { field: "CustReferenceNo", hidden: false, title: $scope.Labels.grdClaim },
                { field: "DateOfLoss", hidden: false, title: $scope.Labels.grdDOL, template: "#= (DateOfLoss === null?' ':kendo.toString(kendo.parseDate(DateOfLoss), 'MM/dd/yyyy'))#" },
                { field: "ClaimHandler", hidden: false, title: $scope.Labels.grdClmRep }
            ]
        });

        var kendoGrid = $("#claimantGrid").data("kendoGrid");
        kendoGrid.table.on("click", ".checkbox", selectRow);



        function gridDataBound(e) {
            var view = this.dataSource.view();
            for (var i = 0; i < view.length; i++) {
                if (checkedIds[view[i].ClaimantID]) {
                    this.tbody.find("tr[data-uid='" + view[i].uid + "']")
                    .addClass("k-state-selected")
                    .find(".checkbox")
                    .attr("checked", "checked");
                }
            }

            
            commonLssService.CheckGrid('LSS Claimant Grid Export', 'claimantGrid');
        }

        function selectRow() {
            var checked = this.checked;
            row = $(this).closest("tr");
            dataItem = kendoGrid.dataItem(row);
            checkedIds[dataItem.ClaimantID] = checked
            if (checked) {
                //-select the row
                row.addClass("k-state-selected");
                ClaimantIds.push(dataItem.ClaimantID);
                OccurrenceIds.push(dataItem.OccurrenceID)
                sInsuredName = dataItem.PolicyHolderName;
            } else {
                //-remove selection
                row.removeClass("k-state-selected");
                ClaimantIds.pop(dataItem.ClaimantID);
                OccurrenceIds.pop(dataItem.OccurrenceID)
                sInsuredName = "";
            }
        }

        function FillSearchCriteria() {
            var searchvalue = "%" + $("#searchvalue").val() + "%";
            if ($scope.rdoCLMCLMNT === "CLM") {
                Claimnumber = searchvalue;
                Claimantname = null;
                ClaimRep = null;
            }
            else if ($scope.rdoCLMCLMNT === "CLMNT") {
                Claimantname = searchvalue;
                Claimnumber = "-1";
                ClaimRep = null;
            }
            else if ($scope.rdoCLMCLMNT === "REP") {
                ClaimRep = searchvalue;
                Claimantname = null;
                Claimnumber = "-1";

            }

            $scope.ClaimantId = 0;
        }

        $scope.SearchClaimants = function () {
            FillSearchCriteria();
            $scope.ClaimantDataSource.read();
            var grid = $("#claimantGrid").data("kendoGrid");
            grid.dataSource.page(1);
        }

        $scope.CreateNewMatter = function () {
            localStorageService.add("cDirty", 'false');
            var NMvalidator = $("#NewMatWindow").kendoValidator().data("kendoValidator");
            if ($("#MatterName").val().trim() != "") {
                if (NMvalidator.validate()) {
                    if (ValidateMatterDetails()) {
                        NewMatterCreation();
                    }
                }
            }
            else if ($("#MatterName").val().trim() == "" ) {
                NMvalidator.validate();
            }
        }

        function NewMatterCreation() {
            var DivLOB = $('#DivLineOfBusiness').data("kendoComboBox").value();

            $.ajax({
                url: submitMatterAPI,
                data: {
                    iEnvId: _envid,
                    iEmpId: _empid,
                    sMatterName: $("#MatterName").val(),
                    sDivOff: DivAndOffValue,
                    ClaimantIds: sClaimantIds,
                    OccurenceIds: sOccurrenceId,
                    InsuredName: sInsuredName,
                    UserGroupCd: localStorageService.get("userProfileData").UserGroupCode,
                    Userid: localStorageService.get("userProfileData").UserId,
                    sDupMatterAction: $scope.DupMatterReturnMessage,
                    UserEmail: localStorageService.get("userProfileData").UserEmail,
                    divLOB: DivLOB
                },
                async: false,
                cache: false,
                dataType: "json",
                success: function (result) {
                    if (result.MessageType != "") {
                        bootbox.alert({ message: result.sOutputMsg, title: "Matter information" });
                    }
                    if (result.MatterId != 0)
                        LoadMatterInfoScreen(result.MatterId);
                },
                error: function (result) {
                }
            });
        }

        function LoadMatterInfoScreen(MatterId) {
            localStorageService.add("UpdateTemplateInd", null);
            window.location = returnFullUrl("Matter/Matter/MatterInfo/" + MatterId + ",0");
        }

        function GetClaimantandOccurrenceIds() {
            if (ClaimantIds.length > 0) {
                for (var i = 0; i < ClaimantIds.length; i++) {
                    if (i == 0)
                        sClaimantIds = ClaimantIds[i];
                    else
                        sClaimantIds = sClaimantIds + "~" + ClaimantIds[i];
                }
                if (OccurrenceIds.length > 0)
                    sOccurrenceId = OccurrenceIds[0];
            }

        }


        function ValidateMatterDetails() {
            DivAndOffValue = $('#DivisionAndOffice').data("kendoComboBox").value();
            var DivOffKey = DivAndOffValue.split("/");

            GetClaimantandOccurrenceIds();

            if (ClaimantIds.length === 0 && DivOffKey[2] == "Y") {
                bootbox.alert({ message: $scope.Labels.MandClmntsMsg, title: $scope.Labels.MsgHeader });
                return false;
            }
            
            var equals = OccurrenceIds.every(function (value) {
                return value === OccurrenceIds[0];
            });
            if (!equals) {
                bootbox.alert({ message: $scope.Labels.MultClmntsMsg, title: $scope.Labels.MsgHeader });
                return false;
            }

            if (ClaimantIds.length === 0) {
                sClaimantIds = "";
                sOccurrenceId = "0";
                sInsuredName = "";
            }

            if (!ValidateMatterDuplicacy())
                return false;

            return true;
        }

        function ValidateMatterDuplicacy() {
            var isValid = true;
            $.ajax({
                url: validateMatterAPI,
                data: {
                    iEnvId: _envid,
                    iEmpId: _empid,
                    sMatterName: $("#MatterName").val(),
                    sDivOff: DivAndOffValue,
                    ClaimantIds: sClaimantIds,
                    OccurenceIds: sOccurrenceId
                },
                async: false,
                cache: false,
                dataType: "json",
                success: function (result) {
                    if (result.sOutputMsg != "") {
                        if (result.MessageType == "YESNO") {
                            bootbox.dialog({
                                message: result.sOutputMsg, title: $scope.Labels.MsgHeader,
                                buttons: {
                                    Yes: {
                                        label: "Yes",
                                        callback: function () {
                                            NewMatterCreation();
                                        }
                                    },
                                    NO: {
                                        label: "No"
                                    }
                                }
                            });
                            isValid = false;
                        }
                        else {
                            if (result.sOutputMsg != "DuplicateMatter") {
                                bootbox.alert({ message: result.sOutputMsg, title: $scope.Labels.MsgHeader });
                                isValid = false;
                            }
                            else {
                                isValid = false;
                                localStorageService.add("DupMatterOccurrenceID", sOccurrenceId);
                                $scope.AddPanelDirty = !($scope.AddPanelDirty);
                                $scope.DuplicateMatterCandidate('Dup Matter Candidate');
                            }
                        }
                    }
                    else {
                        isValid = true;
                    }
                },
                error: function (result) {
                    isValid = false;
                }
            });

            return isValid;

        }

        $scope.ClearSearch = function () {
            $scope.rdoCLMCLMNT = "CLM";
            $("#searchvalue").val("");
            FillSearchCriteria();
            $scope.ClaimantDataSource.read();
        }



        $scope.routes = {
            'DupMatterCandidate': 'Views/Matter/Matter/DuplicateMatterCandidate.htm',
        }

        $scope.DuplicateMatterCandidate = function (Name) {
            $scope.Name = Name;
            $scope.currentScreen = Name.replace(/\s/g, "");
            checkSliderURLUpdate($scope.currentScreen);
            commonLssService.PanelId = $scope.currentScreen;

            $scope.navigateToContentTemplate();

            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
        }


        $scope.navigateToContentTemplate = function () {
            if (commonLssService.PanelId != undefined && commonLssService.PanelId != "")
                return $scope.routes[commonLssService.PanelId] + '?updated=' + $scope.updateTime + '&PageStatus=' + $scope.AddPanelDirty;
        }

        function checkSliderURLUpdate(id) {
            if (!$scope.updateTime)
                $scope.updateTime = Date.now();
        }

        $(".vwpanel").find(".vwpanel-close").on("click", function () {
            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
            if (localStorageService.get("DupMatterReturnMessage") != null && localStorageService.get("DupMatterReturnMessage") != '') {
                $scope.DupMatterReturnMessage = localStorageService.get("DupMatterReturnMessage");
                NewMatterCreation();
            }

        });

    });

}]);
