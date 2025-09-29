lssMvcApp.controllerProvider.register("SelectClonesCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Cloned Matters Selection");
    $scope.Labels = commonLssService.getCurrentLabels();
    var dataArray = [];

    $scope.gridOptionsClonedMatters = jQuery.extend({}, commonLssService.lssGridConfig('LSS Cloned Matters Grid Export', 'gridClonedMatters'));
    
    $scope.LoadClonedMattersData = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                debugger;
                $http({
                    method: 'GET',
                    cache: false,
                    async: false,
                    url: GetClonedMattersList,
                    dataType: "json",
                    params: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        matterId: localStorageService.get("_matterId")
                    }
                }).success(function (data) {
                    options.success(data.Table);
                }).error(function (data) {
                    showLssMessage($scope.Labels.msgTitle, "Error occurred while getting the data.");
                });
            },
        },
        pageSize: $scope.gridOptionsClonedMatters.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    MATTER_ID: { editable: false, nullable: false },
                    MATTER_NAME: { editable: false, nullable: false },
                    RELATED_MATTER_ID: { editable: false, nullable: false },
                    CASE_STATUS_DESC: { editable: false, nullable: false }
                }
            }
        }
    });

    $scope.gridOptionsClonedMatters.dataSource = $scope.LoadClonedMattersData;
    $scope.gridOptionsClonedMatters.autoBind = true;

    $scope.gridOptionsClonedMatters.columns = [
        {
            field: "", title: "", width: 5, template: "<input  href=\"\\#\" type='checkbox' class='checkbox' ></input>"
        },   
        {
            field: "MATTER_ID", title: "Matter ID", width: 25, resizable: false, minScreenWidth: mobileWidth
        },
        {
            field: "MATTER_NAME", title: "Matter Name", width: 150, resizable: false, minScreenWidth: mobileWidth
        },
        {
            field: "RELATED_MATTER_ID", title: "Case Level ID", width: 30, resizable: false, minScreenWidth: mobileWidth
        },
        {
            field: "CASE_STATUS_DESC", title: "Status", width: 50
        }];

    var grid = $("#gridClonedMatters").kendoGrid().data("kendoGrid");
    grid.table.on("click", ".checkbox", selectRow);

    function selectRow() {
        var checked = this.checked,
            row = $(this).closest("tr"),
            grid = $("#gridClonedMatters").data("kendoGrid"),
            dataItem = grid.dataItem(row);

        if (checked == false) {
            row.removeClass('k-state-selected');
            dataArray.splice(dataArray.indexOf(dataItem.MATTER_ID), 1);
        }

        if (checked == true) {
            row.addClass('k-state-selected');
            dataArray.push(dataItem.MATTER_ID);
        }

        //dataItem.set('isChecked', $(this).is(':checked'));
        //if ($scope.checkBoxes[dataItem.EventId])
        //    $scope.checkBoxes[dataItem.EventId] = checked;
    };

    $scope.Apply = function ($event) {
        debugger;
        dataArray.forEach(function (item, index) {
            debugger;
            $.ajax({
                url: CopyDocsToClonedMatter,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    files: localStorageService.get("filesCopy"),
                    mainMatterId: localStorageService.get("MatterId"),
                    clonedMatterId: item
                },
                dataType: "json",
                success: function (result) {
                    showLssNotification("", "Selected document copied to cloned matter successfully.", 'warning');
                }
            });
        });

        setTimeout(function () {
            $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
        }, 100);
    }

    $scope.gridOptionsClonedMatters.selectable = true;

    $scope.gridOptionsClonedMatters.change = function (e) {
        //SelectedMatterData = this.dataItem(this.select());
    }

    $scope.gridOptionsClonedMatters.resizable = true;
    //On grid data bound //$scope.gridOptionsClonedMatters.dataBound = function (e) {}
}]);