lssMvcApp.controllerProvider.register("SupportData_X_CaseTypeCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.OldCode = "";

    $scope.gridXCaseType_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridXCaseType'));
    
    $scope.gridXCaseTypeDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                var selectedTable = $('#cmbSupportDataTables').data("kendoComboBox").text();
                if (selectedTable !== '') {
                    $.ajax({
                        url: GetCaseTypeMappingDataAPI,
                        data: {
                            strTableName: selectedTable
                        },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            
                            if (result !== null)
                                options.success(result);
                            else {
                                options.error(null);
                                $scope.showGridArea = false;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }

                            }
                        },
                        error: function (result) {
                            options.error(result);
                            $scope.showGridArea = false;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    });
                }
            },
            create: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("I", options);
            },
            update: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("U", options);
            }
        },
        //batch: true,
        schema: {
            model: {
                id: "Id",
                fields: {
                    Id: { hidden: true },
                    LitigationCaseTypeId: { hidden: true },
                    LSSCaseTypeId: { hidden: true },                    
                    Des: { hidden: false },
                    Code: { hidden: false },
                }
            }
        },
        pageSize: $scope.gridXCaseType_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridXCaseType_Options.dataSource = $scope.gridXCaseTypeDataSource;
    $scope.gridXCaseType_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridXCaseType_Options.autoBind = false;
    $scope.gridXCaseType_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridXCaseType_Options.cancel = function (e) { preventAction = false; }
    $scope.gridXCaseType_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridXCaseType');
        $scope.Labels.Description = "Description";
    }

    $scope.gridXCaseType_Options.columns = [
         {
             field: "Id", title: "Litigation Case Type", hidden: true
         },
        {
            field: "LitigationCaseTypeId", title: "LSS Case Type", hidden: true
        },
        {
            field: "LSSCaseTypeId", title: "LSS Case Type", hidden: true
        },
       
        {
            field: "Des", title: "LSS Case Type", editor: LSSCaseTypeDropDownEditor
        },
        {
            field: "Code", title: "Premonition Litigation Case Type", editor: LitigationCaseTypeDropDownEditor
        },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {

        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridXCaseType').data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Des;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        
        var sData = "";
        var litigationCaseTypeId = "";
        var lSSCaseTypeId = "";
        if (alterFlag !== "D") {
            if ($("#litigationCaseType").data("kendoDropDownList") !== null)
                litigationCaseTypeId = $("#litigationCaseType").data("kendoDropDownList").value();
            if ($("#lssCaseType").data("kendoDropDownList") !== null)
                lSSCaseTypeId = $("#lssCaseType").data("kendoDropDownList").value();
        }
        if (alterFlag === "I") {
            sData = dataItem.Id + "##" + litigationCaseTypeId + "##" + lSSCaseTypeId;
        }
        else if (alterFlag === "U") {

            sData = dataItem.Id + "##" + litigationCaseTypeId + "##" + lSSCaseTypeId;
        }
        else if (alterFlag === "D") {

            sData = dataItem.Id + "##" + litigationCaseTypeId + "##" + lSSCaseTypeId;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    function LitigationCaseTypeDropDownEditor(container, options) {
        if (options.model.isNew()) {
            $('<input id="litigationCaseType" name="' + options.field + '"  required validationMessage="Premontion litigation case type is required"/><span class="k-invalid-msg" data-for="litigationCaseType"></span>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: false,
                            dataTextField: "Prem_Casetype",
                            dataValueField: "Prem_LitScan_CaseType_Id",
                            dataSource: $scope.LitigationCaseTypeList
                        });
        }
        else {
            $('<input id="litigationCaseType" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
                    .appendTo(container);
        }
    }

    function LSSCaseTypeDropDownEditor(container, options) {
        if (options.model.isNew()) {
            $('<input id="lssCaseType" name="' + options.field + '"  required validationMessage="LSS case type is required"/><span class="k-invalid-msg" data-for="lssCaseType"></span>')
                            .appendTo(container)
                            .kendoDropDownList({
                                autoBind: false,
                                dataTextField: "case_type_desc",
                                dataValueField: "case_type_id",
                                dataSource: $scope.LSSCaseTypeList
                            });
        }
        else {
            $('<input id="lssCaseType" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
                    .appendTo(container);
        }
    }
    $scope.LitigationCaseTypeList = {        
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetAllLitigationCaseTypesAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            options.success(result);
                        }
                        else
                            options.error(null);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    $scope.LSSCaseTypeList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetAllLSSCaseTypesAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            options.success(result);
                        }
                        else
                            options.error(null);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    //--------------- END - edit templates ----------------------

}]);