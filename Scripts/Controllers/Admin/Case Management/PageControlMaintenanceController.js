

lssMvcApp.controllerProvider.register("PageControlMaintenanceCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    commonLssService.setTitle("Page Control Maintenance");
    var preventAction = false;
    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeID = localStorageService.get("userProfileData").EmployeeId;

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.PageFamilyDataSource = new kendo.data.DataSource({
       
        transport: {
            read: function (options) {
                $.ajax({
                    url: getPageFamilyListAPI,
                    dataType: "json",
                    data: {
                        iEnvId: EnvId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);

                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
            },
        },
        requestEnd: function (e) {
            e.response.unshift({
                PAGE_Family_name: "No Selection", PAGE_family_ID: 0
            });

        }
    });

    $scope.PageFamilyDataBound = function (e) {
        var PageFamilyCtrl = $("#PageFamilyComboBox").data("kendoComboBox");
        PageFamilyCtrl.select(0);
    }
    $scope.PageDataBound = function (e) {
        var PageCtrl = $("#PageComboBox").data("kendoComboBox");
        PageCtrl.select(0);
    }
    $scope.PageFamilyComboBoxOnChange = function (e) {

        $scope.PageDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getPageListOfSelectedFamilyAPI,
                        dataType: "json",
                        data: {
                            iEnvId: EnvId,
                            familyId: $('#PageFamilyComboBox').data("kendoComboBox").value()
                        },
                        async: true,
                        cache: false,
                        success: function (result) {
                            options.success(result);

                        },
                        error: function (result) {
                            console.log(result);
                        }
                    });
                },
            },
            requestEnd: function (e) {
                e.response.unshift({
                    PageName: "No Selection", PageID: 0
                });

            }
        });
    }

    //grid functions
    $scope.PageControlDataGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page Control Maintenance Grid Export', 'PageControlDataGrid'));

    $scope.PageControlDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                var varPageFamilyComboBox = $('#PageFamilyComboBox').data("kendoComboBox").value();
                if (typeof varPageFamilyComboBox == 'undefined' || varPageFamilyComboBox.length == 0) {
                    varPageFamilyComboBox = '-1';
                }
                var varPageComboBox = $('#PageComboBox').data("kendoComboBox").value();
                if (typeof varPageComboBox == 'undefined' || varPageComboBox.length == 0) {
                    varPageComboBox = '-1';
                }
                var varControlID = $("#controlId").val();
                if (typeof varControlID == 'undefined' || varControlID.length == 0) {
                    varControlID = '-1';
                }
                var varControlName = $("#controlName").val();
                if (typeof varControlName == 'undefined' || varControlName.length == 0) {
                    varControlName = '-1';
                }

                $.ajax({
                    url: getPageControlDataOnSearchAPI,
                    dataType: "json",
                    type: 'POST',
                    contentType: "application/json",
                    data: JSON.stringify({
                        iEnvId: EnvId,
                        PageSelVal: varPageComboBox,
                        ControlId: varControlID,
                        ControlName: varControlName,
                        PageFamilyID: varPageFamilyComboBox
                    }),
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                controlType = $("#ControlType").data("kendoDropDownList").text();
                pageID = $("#PageName").data("kendoDropDownList").value();
                controlName = options.data.ControlName;
                controlID = options.data.ControlID;
                relatedControlId = (typeof options.data.RelatedControlId !== 'undefined' ? options.data.RelatedControlId : "");
                if (!IsDuplicateData(-1, pageID, controlName, controlID, controlType)) {
                    $.ajax({
                        url: insertPageControlDataAPI,
                        data: {
                            iEnvId: EnvId,
                            intPageId: pageID,
                            strControlName: controlName,
                            strControlId: controlID,
                            strControlType: controlType,
                            strRelatedControlId: relatedControlId
                        },
                        async: false,
                        cache: false,
                        success: function (result) {

                            var grid = $("#PageControlDataGrid").data("kendoGrid");
                            grid.dataSource.read();
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                }
            },
            update: function (options) {

                preventAction = false;
                controlType = $("#ControlType").data("kendoDropDownList").text();
                pageID = $("#PageName").data("kendoDropDownList").value();
                controlName = options.data.ControlName;
                controlID = options.data.ControlID;
                relatedControlId = options.data.RelatedControlId;
                if (!IsDuplicateData(options.data.PageControlID, pageID, controlName, controlID, controlType)) {
                    $.ajax({
                        url: updatePageControlDataAPI,
                        data: {
                            iEnvId: EnvId,
                            intPageControlId: options.data.PageControlID,
                            intPageID: pageID,
                            strControlName: controlName,
                            strControlId: controlID,
                            strControlType: controlType,
                            strRelatedControlId: relatedControlId
                        },
                        async: false,
                        cache: false,
                        success: function (result) {

                            var grid = $("#PageControlDataGrid").data("kendoGrid");
                            grid.dataSource.read();
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                }

            }

        },

        schema: {
            model: {
                id: "PageControlID",
                fields: {
                    PageName: {
                        validation: { required: true },
                        editable: true,
                        nullable: false,
                        defaultValue: { PageID: -1 }
                    },
                    ControlID: { validation: { required: true, required: { message: $scope.Labels.ErrorMsgControlID } }, }
                }
            }
        },

        pageSize: $scope.PageControlDataGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });
    $scope.PageControlDataGridOptions.dataSource = $scope.PageControlDataSource;
    $scope.PageControlDataGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.PageControlDataGridOptions.dataBound = datalength;
    $scope.PageControlDataGridOptions.autobind = true;
    $scope.PageControlDataGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.PageControlDataGridOptions.edit = function (e) {

        preventAction = true;
        $scope.pageIDVal = e.model.PageName.PageID;
    }
    $scope.PageControlDataGridOptions.cancel = function (e) {
        preventAction = false;
    }
    //$scope.PageControlDataGridOptions.dataBound = function (e) {
    //    preventAction = false;
    //}
    $scope.PageControlDataGridOptions.columns = [
                { field: "PageControlID", title: "PageControlID", hidden: true, menu: false },
                { field: "PageName.PageID", title: "PageID", template: "#=PageName.PageID#", hidden: true, menu: false },
                { field: "PageName.PageName", title: $scope.Labels.LblPageName, editor: PageNameDropDownEditor, template: "#=PageName.PageName#" },
                { field: "ControlType", title: $scope.Labels.LblPageControlType, editor: ControlTypeDropDownEditor },
                {
                    field: "ControlName", title: $scope.Labels.LblPageControlName,
                    editor: '<textarea class="k-input k-textbox" name="ControlName" required validationMessage = "' + $scope.Labels.ErrorMsgControlName + '" data-bind="value:ControlName"></textarea>'
                },
                { field: "ControlID", title: $scope.Labels.LblPageControlID },
                { field: "RelatedControlId", title: $scope.Labels.LblRelatedControlId },
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px" }
    ];

    function datalength(kendoEvent) {
        commonLssService.CheckGrid('LSS Page Control Maintenance Grid Export', 'PageControlDataGrid');
        preventAction = false;
    }
    function PageNameDropDownEditor(container, options) {
        $('<input id="PageName" required validationMessage = "' + $scope.Labels.ErrorMsgPageName + '" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "PageName",
                                dataValueField: "PageID",
                                serverFiltering: true,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getPageDataAPI,
                                            data: {
                                                iEnvId: EnvId
                                            }
                                        }
                                    },

                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            PageName: "----------SELECT----------", PageID: ''
                                        });
                                    }

                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#PageName').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.PageID === $scope.pageIDVal;
                                        });
                                        if ($('#PageName').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#PageName').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }

                            });
        $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);

    }
    function ControlTypeDropDownEditor(container, options) {
        $scope.ControlTypeVal = options.model.ControlType;
        if ($scope.ControlTypeVal == " ") {
            $scope.ControlTypeVal = "0";
        }
        $('<input id="ControlType" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "Text",
                    dataValueField: "id",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: [{ id: "0", Text: "" }, { id: "8", Text: "ANCHOR" }, { id: "4", Text: "BTN" }, { id: "7", Text: "CHK" }, { id: "2", Text: "DROPDOWN" }, { id: "6", Text: "DVTTL" }, { id: "9", Text: "IMAGE" }, { id: "1", Text: "LABEL" },
                        { id: "10", Text: "LABELWITHOUTCOLON" },
                        { id: "5", Text: "RDO" },
                        { id: "3", Text: "TXT" }
                    ],
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#ControlType').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.Text === $scope.ControlTypeVal;
                            });
                            if ($('#ControlType').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#ControlType').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
    }
    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.ErrorMsgDelete.replace("[ControlName]", dataItem.ControlName),
            title: "Question",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {

                        $.ajax({
                            url: deletePageControlDataAPI,
                            dataType: "json",
                            data: {
                                iEnvId: EnvId,
                                intControlPageID: dataItem.PageControlID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#PageControlDataGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }

        });
    }
    function IsDuplicateData(pageControlId, pageId, controlName, controlId, controlType) {

        var Result = false;
        $.ajax({
            url: isDuplicateDataAPI,
            dataType: "json",
            data: {
                iEnvId: EnvId,
                intPageControlId: pageControlId,
                intPageId: pageId,
                strControlName: controlName,
                strControlId: controlId,
                strControlType: controlType
            },
            async: false,
            cache: false,
            success: function (result) {
                if (result === true) {
                    bootbox.alert({
                        message: $scope.Labels.ErrorMsgDuplicate, title: "Error"
                    });
                }
                console.log(result);
                Result = result

            },
            error: function (result) {
                console.log(result);
            }
        });
        return Result;
    }
    $scope.ClearSearch = function () {

        $("#controlId").val("");
        $("#controlName").val("");
        $("#PageComboBox").data("kendoComboBox").select(0);
    }

    $scope.loadGrid = function () {
        preventAction = false;
        $scope.PageControlDataSource.read();
        $scope.PageControlDataGrid.setDataSource($scope.PageControlDataSource);
        $scope.PageControlDataGrid.dataSource.page(1);
    }


}]);