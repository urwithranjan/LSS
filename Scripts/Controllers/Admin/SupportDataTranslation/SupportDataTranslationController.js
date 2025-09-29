lssMvcApp.controllerProvider.register("SupportDataTranslationCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', '$timeout', '$route', '$templateCache', 'lssAPIFactory', function ($scope, $controller, $http, $compile, commonLssService, $timeout, $route, $templateCache, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data Translation");
    $scope.isNewSearch = false;
    $scope.ShowTransGrid = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    profileData = localStorageService.get("userProfileData");
    $scope.TableName = "";
    $scope.CultureId = "";
    $scope.SupportTableDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getSupportTranslationDataTableNameAPI,
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.SupportCultureDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getSupportCulturesAPI,
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.SupportCultureDataBound = function (e) {
        var cultureCtrl = $("#lstSupportCulture").data("kendoComboBox");
        cultureCtrl.select(0);
    }
    SetFocus('lstSupportTable', 500, 2);    


    $scope.clearFilter = function () {
        var cultureCtrl = $("#lstSupportCulture").data("kendoComboBox");
        cultureCtrl.select(0);
        $scope.ShowTransGrid = false;
    }

    $scope.SupportDataTransGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS SupportDataTranslation Grid Export', 'SupportDataTransGrid'));

    $scope.SupportDataTransDataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getTranslatedSupportDataAPI,
                    dataType: "json",
                    data: $scope.GetSearchData(),
                    cache: false,
                    success: function (result) {
                      
                        $scope.ShowTransGrid = true;
                        var panelbar = $("#panelbar").data("kendoPanelBar");
                        panelbar.collapse($("li", panelbar.element));
                        options.success(result);
                        if (typeof $scope.$root!=='undefined' && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    },
                    error: function (result) {
                    }
                });
            },
            update: function (options) {
                var recMode = "U";
                if (options.data.TranId === "0")
                    recMode = "I";
                $.ajax({
                    url: insertUpdateDeleteTranslatedSupportDataAPI,
                    data: {
                        iId: options.data.TranId,
                        sTableName: $scope.TableName,
                        iLocalId: $scope.CultureId,
                        sTextvalue: options.data.Textvalue,
                        sCodeValue: options.data.Id,
                        sflag: recMode
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result !== "") {
                            //showLssMessage($scope.Labels.LegalSolutionsSuite, result);
                            $scope.SupportDataTransDataSource.read();
                        }
                    },
                    error: function (result) {
                    }
                });
            },
        },
        pageSize: $scope.SupportDataTransGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "",
                fields: {
                    Id: { editable: false, nullable: false },
                    Description: { editable: false, nullable: true, },
                    Textvalue: { editable: true, nullable: true },
                    TranId: { editable: false, nullable: true },
                }
            }
        }
    });

    $scope.SupportDataTransGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.SupportDataTransGridOptions.columns = [
        { field: "Id", title: $scope.Labels.CodeId, width: "10%" },
        { field: "Description", title: $scope.Labels.BaseDesription },
        { field: "Textvalue", title: $scope.Labels.TranslatedDesc }, {
            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, {
                name: "destroy", text: " "
            }], title: "", width: "10%"
        }]

    $scope.SupportDataTransGridOptions.remove = function (e) {
        if (typeof e !== 'undefined')
            e.preventDefault();

        $.ajax({
            url: insertUpdateDeleteTranslatedSupportDataAPI,
            data: {
                iId: e.model.TranId,
                sTableName: $scope.TableName,
                iLocalId: $scope.CultureId,
                sTextvalue: e.model.Textvalue,
                sCodeValue: e.model.Id,
                sflag: "D"
            },
            async: false,
            cache: false,
            success: function (result) {
                if (result !== "") {
                    //showLssMessage($scope.Labels.LegalSolutionsSuite, result);
                    $scope.SupportDataTransDataSource.read();
                }
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    $scope.SupportDataTransGridOptions.dataBound = function (e) {
        var grid = $("#SupportDataTransGrid").data("kendoGrid");
        var gridData = grid.dataSource.view();
        for (var g = 0; g < gridData.length; g++) {
            var currentRow = grid.table.find("tr[data-uid='" + e.sender._data[g].uid + "']");
            if (e.sender._data[g].TranId === "0")
                $(currentRow).find(".k-grid-delete").hide();
        }
        commonLssService.CheckGrid('LSS Support Data TransGrid Grid Export', 'SupportDataTransGrid');
    }

    $scope.SupportDataTransGridOptions.cancel = function (e) {
        if (typeof e !== 'undefined')
            e.preventDefault();
        $scope.SupportDataTransDataSource.read();
    }

    $scope.SupportDataTransGridOptions.autoBind = true;
    $scope.SupportDataTransGridOptions.selectable = true;

    $scope.GetSearchData = function () {
        TableName = $("#lstSupportTable").val();
        CultureId = $("#lstSupportCulture").val();
        if (TableName === "") TableName = "0";
        if (CultureId === "") CultureId = "1";
        return {
            sTableName: TableName,
            sCultureId: CultureId
        };
    };

    $scope.loadSupportDataTransGrid = function () {
       
        var SDTValidator = $("#SupportDataTransWindow").kendoValidator({
            rules: {
                SupportTableRule: function (input) {

                    var isValid = true;
                    var SupportTableVal = $('#lstSupportTable').data("kendoComboBox").value();
                    if (input.is("[name=lstSupportTable]")) {
                        if (typeof SupportTableVal == null || SupportTableVal == "")
                            isValid = false;
                    }
                    return isValid;
                },
                SupportCultureRule: function (input) {
                    var isValid = true;
                    var SupportCultureVal = $('#lstSupportCulture').data("kendoComboBox").value();
                    if (input.is("[name=lstSupportCulture]")) {
                        if (typeof SupportCultureVal == null || SupportCultureVal == "")
                            isValid = false;
                    }
                    return isValid;
                }
            },
            messages: {
                SupportTableRule: $scope.Labels.SupportTableMsg,
                SupportCultureRule: $scope.Labels.SupportCultureMsg,
            }
        }).data("kendoValidator");
        
        if (SDTValidator.validate()) {
            
            $scope.TableName = $("#lstSupportTable").val();
            $scope.CultureId = $("#lstSupportCulture").val();
            if ($scope.TableName != null && $scope.CultureId != null) {
                $scope.SupportDataTransDataSource.read();
                $scope.SupportDataTransGrid.setDataSource($scope.SupportDataTransDataSource);
            }
        }
    }
}]);